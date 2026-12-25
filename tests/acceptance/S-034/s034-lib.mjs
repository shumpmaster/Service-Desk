// S-034's one way in: #628's real records at its moments, made-up pull requests beside them, and what each screen says
// of a pull request. Check author, written from specs/S-034.md (frozen 2026-12-25) before any work exists. Not a test
// file. It has its own reader of a waiting row (`needs`): S-020's locked one refuses a row without a time, which AC4 asks for.
import fs from 'node:fs';
import { after } from 'node:test';
import { gitBlob } from '../S-027/s027-set.mjs';
import { serviceDesk, commitTo } from '../S-027/s027-projects.mjs';
import { unsaid } from './s034-trial.mjs';
import { openDesk as open, iso, MIN, HOUR, NOW, SD, ML, OWNER, PROJECT } from './s034-desk.mjs';

export { iso, MIN, HOUR, NOW, SD, ML, OWNER, PROJECT };
export const PO = 'Personal-Org-Operating-Model';
export const R628 = JSON.parse(fs.readFileSync(new URL('./s034-628.json', import.meta.url), 'utf8'));
export const WEEK = JSON.parse(fs.readFileSync(new URL('./s034-week.json', import.meta.url), 'utf8')).pulls;
export const RELEASE = 'item/P-005'; export const ORDINARY = 'build/builder/P-005-x';
const T = (s) => Date.parse(`2026-12-25T${s}Z`);
export const OPENED = Date.parse(R628.pull.created_at); export const READY = T('14:05:26'); export const VERDICT = T('14:29:28'); export const MERGED = T('14:29:42');
// #628's files with the design reviewer's verdict not in yet, or asking for changes (a made-up text under its true fingerprint).
export const ASKS = 'Verdict: FAIL\n\nA sample.\n'; const FAIL = gitBlob(ASKS); R628.blobs[FAIL] = ASKS; const design = (f) => /reviews\/628\/design-reviewer\.md$/.test(f.filename);
export const LACKING = { 'is missing': (l) => l.filter((f) => !design(f)), 'asks for changes': (l) => l.map((f) => (design(f) ? { ...f, sha: FAIL } : f)) };
export const STATUSES = Object.fromEntries(Object.entries(R628.heads).map(([k, h]) => [h, R628.statuses[k]]));

// #628 as GitHub gave it at a moment: 'draft' (13:50Z), 'ready' (14:05:26Z, both agents' verdicts in), 'verdict' (14:29:28Z,
// the owner's PASS in, not merged yet) or 'merged'. Its files, verdicts, checks and events are the real ones.
export function at628(moment, { from = 0, ref = RELEASE, files = (l) => l, ...over } = {}) {
  const k = moment === 'merged' ? 'verdict' : moment; const done = moment === 'merged';
  const till = { draft: T('13:50:00'), ready: READY, verdict: VERDICT, merged: MERGED + 2000 }[moment];
  return {
    from, ...R628.pull, state: done ? 'closed' : 'open', draft: moment === 'draft', closed_at: done ? R628.pull.closed_at : null, merged_at: done ? R628.pull.merged_at : null, merge_commit_sha: done ? R628.pull.merge_commit_sha : null,
    updated_at: iso(till), head: { ...R628.pull.head, ref, sha: R628.heads[k] }, files: files(R628.files[k]), events: R628.events.filter((e) => Date.parse(e.created_at) <= till), ...over,
  };
}
// A made-up pull request. o: { ref, base, headRepo, opened, updated, draft, events, refuse, refuse_last, from, ms, state }
export function show(n, o = {}) {
  const repo = o.repo || SD; const full = `${OWNER}/${repo}`; const opened = o.opened ?? NOW - 30 * HOUR;
  return {
    from: o.from || 0, number: n, id: n * 10, title: `Sample pull request ${n}`, body: `## What this means for you\nA sample.\n\nMilestone: ${o.ms || 'none'}\n`, state: o.state || 'open', draft: o.draft === true, user: { login: OWNER }, author_association: 'OWNER',
    html_url: `https://github.com/${full}/pull/${n}`, created_at: iso(opened), updated_at: iso(o.updated ?? opened), closed_at: o.state === 'closed' ? iso(o.updated) : null, merged_at: null, labels: [],
    head: { ref: o.ref || ORDINARY, sha: String(n).padStart(40, 'a'), repo: { full_name: o.headRepo || full, private: false } }, base: { ref: o.base || 'main', sha: 'b'.repeat(40), repo: { full_name: full, private: false } }, events: o.events || [], files: [{ sha: 'c'.repeat(40), filename: 'docs/sample.md', status: 'added', additions: 1, deletions: 0, changes: 1 }], ...(o.refuse ? { refuse: o.refuse } : {}), ...(o.refuse_last ? { refuse_last: o.refuse_last } : {}),
  };
}
export const ready = (t) => ({ event: 'ready_for_review', created_at: iso(t) }); export const drafted = (t) => ({ event: 'convert_to_draft', created_at: iso(t) });
// `n` events that are no move, a minute apart, ending at `t`.
export const other = (n, t) => Array.from({ length: n }, (_, i) => ({ event: i % 2 ? 'referenced' : 'labeled', created_at: iso(t - (n - i) * 1000) }));

// The sample Service-Desk with the real rules for who must review what: seven steps wait in it, or none (`quiet`).
const samples = new Map();
export function service(quiet = false) {
  if (!samples.has(quiet)) { const s = serviceDesk({ waits: !quiet }); commitTo(s, { 'governance/risk-paths.toml': R628.risk }, NOW - HOUR, 'The rules for who reviews what'); samples.set(quiet, s); }
  return samples.get(quiet);
}
export const OTHERS = ['P-002-criteria-2', 'P-001-stop-1', 'question:P-001-first-question', 'question:P-001-second-question', 'status:P-003', 'Q-900-merge-by-hand']; // and the hold card, named by its commit

let desk = null;
const shut = () => { if (desk) { desk.app.restore(); desk = null; } };
after(shut);
// desk({ pulls: [ [number, ...shows] ], at, hash, quiet }): the open desk, once its first reads are in. One at a time: it stands in the place of this process's own page and clock.
export async function deskWith({ pulls = [], at = NOW, hash = '#/t/needs', quiet = false, first = 65000, before = null, ...o } = {}) {
  shut(); const list = pulls.map(([number, ...shows]) => ({ number, shows }));
  desk = await open({ at, hash, samples: { [SD]: service(quiet) }, pulls: { [o.repo || SD]: list }, projects: [o.repo || SD], blobs: R628.blobs, statuses: STATUSES, model: o.model });
  const d = Object.assign(desk, more(desk, o.repo || SD, at)); if (before) before(d); if (first) await d.pass(first); return d;
}
const squeeze = (t) => unsaid(t.replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').replace(/ (?=[,.;])/g, '').trim());
function more(d, repo, at) {
  const { app, findAll } = d; const gh = d.hubs[repo]; const say = (e) => squeeze(words(e));
  const words = (e) => (e.text != null ? e.text : e.children.map(words).join(' '));
  return {
    gh, words: () => squeeze(words(app.view)),
    // To the minute `m` of the desk's clock, counted from the moment it was opened.
    async to(m) { const left = at + m * MIN - Date.now(); if (left > 0) await d.pass(left); },
    async see(hash, o = {}) { await app.go(hash); await d.pass(1500, o); return squeeze(words(app.view)); },
    // The rows of Needs you's "Waiting on you", in order: { place, id, text, wait (minutes, or null when there is no "waiting …" line) }.
    async needs(o = {}) {
      if (!/^#\/t\/needs/.test(globalThis.location.hash)) await d.see('#/t/needs', o);
      return findAll(app.view, (e) => e.attrs && 'data-wait' in e.attrs).map((e, i) => { const text = say(e); return { place: i + 1, id: e.attrs['data-wait'], text, wait: waited(text) }; });
    },
    async row(n, o) { return (await d.needs(o)).find((r) => r.id === `pr:${n}`) || null; },
    // The count on the tab, as a screen reader is told it.
    count: () => { const l = findAll(app.view, (e) => /^Needs you, /.test((e.attrs && e.attrs['aria-label']) || '')).map((e) => e.attrs['aria-label'])[0] || ''; const m = l.match(/(\d+) waiting/); return m ? Number(m[1]) : /nothing waiting/.test(l) ? 0 : null; },
    // The core board (S-001 AC80): a pull request's card, and how many are "With the agents".
    async board() {
      await d.see('#/waiting'); const t = squeeze(words(app.view)); const m = t.match(/With the agents: ?(\d+)/);
      return { agents: m ? Number(m[1]) : 0, card: (n) => { const c = findAll(app.view, (e) => e.attrs && e.attrs['data-card'] === `${repo}|pr|${n}`)[0]; return c ? say(c) : null; }, ids: findAll(app.view, (e) => e.attrs && 'data-card' in e.attrs && /Place \d+ of \d+ waiting on you/.test(say(e))).map((e) => e.attrs['data-card']) };
    },
    // Each ask for a pull request's moves: { minute, page }.
    asks: (n) => gh.log.filter((e) => e.meta && e.meta.what === 'events' && e.meta.number === n).map((e) => ({ minute: e.minute, page: e.meta.page || 1, for: e.for, refused: !!e.meta.refused, at: e.minute })),
  };
}
// "waiting 9 h 2 min", "waiting 3 days", in minutes; null with no such line.
const LINE = /\bwaiting(?: \d+ (?:days?|d|hours?|h|minutes?|min)\b)+/;
export function waited(text) {
  const m = text.match(LINE); if (!m) return /\bwaiting (?:less than|under|just)/.test(text) ? 0 : null; const n = (re) => Number((m[0].match(re) || [])[1] || 0);
  return (n(/(\d+) d/) * 24 + n(/(\d+) h/)) * 60 + n(/(\d+) m/);
}
// A wait that started at `t`, read now: true to the minute (to the day once it is written in days).
export const since = (row, t) => { const real = (Date.now() - t) / MIN; if (!row || row.wait === null) return false; return / days?\b/.test((row.text.match(LINE) || [''])[0]) ? real >= 23 * 60 && Math.abs(row.wait - real) <= 24 * 60 : Math.abs(row.wait - real) <= 2; };
export const lineOf = (row) => (row ? (row.wait === null ? `no "waiting …" line: "${row.text}"` : `waiting ${row.wait} min: "${row.text}"`) : 'not listed');
