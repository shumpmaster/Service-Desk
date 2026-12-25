// The head of a ready-made list (spec S-032, J1): what the page draws, greyed, while the rest of the list is still coming.
// Made by the job (src/tools/ready-list.mjs), read by the page's own list and map code (tl-page.js, tl-map.js); the page
// loads nothing of this file. Pure: no network, no storage, no clock.
//
// A head is { built: { form, value: { events, levels, offMain, plans, sessions } }, turns, later, facts }: `built` in the
// list's own form with only some of its steps, each whole and unchanged, in the list's own order; `turns` the list's own
// for those steps; and `facts`, what only the whole list tells:
//   phase   the number of the phase the page names, or null
//   counts  { <level's number>: how many steps it holds }
//   gaps    { <level's number, or '' for the project's own rows>: [the places among its rows here where others are missing] }
//   seats   { <session item's id>: [its level's number or '', its place among the rows there] }
//   unlisted [the steps here that the page has no row for (sessionevents.js listedEvents)]
//   here    [the sessions here that worked in this project]
//   height  { main, map }: where main runs on the phases' maps and how tall they are; null with no plan
//   lanes   { <phase's number>: { rows: how many rows of lanes its map has, of: { <lane>: its row } } }
//   breaks  { <phase's number, or '' with no plan>: [the places among its marks here where others are missing] }
//   on      { <step's id>: its lane }, where the steps here alone would say another
//   names   { <lane>: [title, code, word] }, the same

import { mapBase, markOrder } from './tl-map.js';
import { listParts, phaseOfList, timeOf, windowOf } from './tl-page.js';
import { SESSION_ITEMS, sessionIdOf } from './sessionevents.js';

export const HEAD_STEPS = 300; // the newest steps it holds, folded ones counted
export const HEAD_MOST = 200_000; // its bytes as sent, at most (AC2)
const ROUND = 10; // rows and marks on each side of an older step that waits on the owner
const own = (o, k) => (o[k] = o[k] || []);
const isNumber = (v) => typeof v === 'string' && /^\d+(\.\d+)*$/.test(v);
const names = ({ kind, project, version, commit, made_at, run, part }) => ({ kind, project, version, commit, made_at, run, part });

/**
 * A list (`built.value`, and a head's facts) as the page builds it: { lp (its rows), phase, plan, maps, files, opening }, the
 * last the rows the page opens on ({ seen, from }: those in the newest step's folds, and how far back). With no plan the
 * map is the opening's, as the page draws no more of it than its window.
 */
export function asDrawn(project, value, later = null, facts = null) {
  const files = typeof later === 'string' ? { ...value.plans, 'intake/later-work.md': later } : value.plans;
  const lp = listParts({ project, events: value.events, levels: value.levels, files, sessions: value.sessions, facts });
  const phase = phaseOfList(lp);
  const plan = lp.plans.size > 0;
  const holders = lp.timed.length ? lp.timed[0].holders : [];
  const seen = lp.rows.filter((x) => x.holders.every((h) => holders.includes(h)));
  const { from } = windowOf(seen);
  const map = mapBase({ lp: { ...lp, rows: lp.stations }, phase, plan, from, offMain: new Set(value.offMain), plans: lp.plans, facts });
  return { lp, phase, plan, maps: plan ? map.all : [map], files, opening: { seen, from } };
}

/** The first of a plan's text (its title and what it is for), its section 3 and its "Not milestones yet": all the page draws of it before it is opened. */
function planCut(text) {
  const from3 = text.indexOf('## 3.');
  const to3 = from3 < 0 ? -1 : text.indexOf('## 4.', from3 + 1);
  const later = text.search(/^## Not milestones yet\s*$/m);
  const next = later < 0 ? -1 : text.slice(later + 3).search(/^## /m);
  const parts = [];
  if (from3 >= 0) parts.push([from3, to3 < 0 ? text.length : text.indexOf('\n', to3) < 0 ? text.length : text.indexOf('\n', to3) + 1]);
  if (later >= 0) parts.push([later, next < 0 ? text.length : later + 3 + next]);
  parts.sort((a, b) => a[0] - b[0]);
  const top = text.slice(0, parts.length ? parts[0][0] : text.length);
  const lines = [/^# .*$/m.exec(top), /^purpose:.*$/m.exec(top)].filter(Boolean).sort((a, b) => a.index - b.index).map((m) => `${m[0]}\n`);
  let at = 0;
  return `${lines.join('')}\n${parts.map(([a, b]) => { const s = text.slice(Math.max(a, at), b); at = Math.max(at, b); return s; }).join('')}`;
}

/** The steps under each row: those a merge or a pull request brought, and those whose number stands under the row's own ("3.1.328.1"). */
function foldsOf(events) {
  const byId = new Map(events.map((e) => [e.id, e]));
  const byNumber = new Map(events.filter((e) => isNumber(e.number)).map((e) => [e.number, e]));
  const hostOf = new Map();
  const under = new Map();
  for (const e of events) {
    const up = byId.get(e.rolls_into) || (isNumber(e.number) && byNumber.get(e.number.replace(/\.\d+$/, ''))) || null;
    if (!up || up === e) continue;
    hostOf.set(e, up);
    if (!under.has(up)) under.set(up, []);
    under.get(up).push(e);
  }
  return { byId, hostOf, under };
}

/** Whether each of `all` is here (`has`), as the places among those here where others are missing. */
function gapsOf(all, has) {
  const out = [];
  let k = 0;
  let missing = false;
  for (const x of all) {
    if (!has(x)) { missing = true; continue; }
    if (missing) out.push(k);
    missing = false;
    k += 1;
  }
  if (missing) out.push(k);
  return out;
}

/** What any head of the list holds (`must`), the newest steps' rows after that (`newest`), and what the head is made with. */
function chosen(list) {
  const project = list.project || (list.built.value.events[0] || {}).project;
  const value = list.built.value;
  const whole = asDrawn(project, value, list.later);
  const { events } = value;
  const folds = foldsOf(events);
  const rowOf = (e) => { const seen = new Set(); let x = e; while (folds.hostOf.has(x) && !seen.has(x)) { seen.add(x); x = folds.hostOf.get(x); } return x; };
  const timed = events.filter((e) => !folds.hostOf.has(e) && timeOf(e) != null).map((e) => [e, timeOf(e)]).sort((a, b) => b[1] - a[1]).map(([e]) => e);
  const must = new Set();
  const { lp, maps } = whole;
  // the opening: its rows, with the folds of the newest open
  const { seen, from } = whole.opening;
  for (const x of seen) if (x.row.time == null || x.row.time >= from) must.add(x.row.event);
  if (!whole.plan) for (const x of lp.stations) if (x.row.time >= from) must.add(x.row.event); // its map is the opening's
  // the pull requests that name a sprint
  const sprints = new Set(value.levels.filter((l) => l.item === 'sprint').map((l) => (/^PR #(\d+)$/.exec(l.code || '') || [])[1]).filter(Boolean));
  for (const e of events) { const m = e.kind === 'pull request' && /\/pull\/(\d+)$/.exec(String(e.source)); if (m && sprints.has(m[1])) must.add(e); }
  // round each step that waits on the owner: rows by time, rows as they stand in the list, and marks on its phase's map
  const round = (all, i) => { if (i >= 0) for (const e of all.slice(Math.max(0, i - ROUND), i + ROUND + 1)) must.add(e); };
  const rows = lp.rows.map((x) => x.row.event);
  const marks = whole.plan ? maps.filter((b) => b.phaseNumber != null).map((b) => b.stations.map((s) => s.e)) : [lp.stations.filter((x) => x.row.time != null && !SESSION_ITEMS.has(x.row.item)).map((x) => ({ e: x.row.event, t: x.row.time })).sort(markOrder).map((x) => x.e)];
  for (const e of events) {
    if (e.waits_on_owner !== true) continue;
    must.add(e);
    const row = rowOf(e);
    round(timed, timed.indexOf(row));
    const steps = timed.filter((x) => isNumber(x.number) || x === row); // so that no session's items take the steps' places
    round(steps, steps.indexOf(row));
    round(rows, rows.indexOf(e));
    for (const m of marks) round(m, m.indexOf(e));
  }
  return { list, project, value, whole, folds, rowOf, timed, must, marks };
}

/** The steps of a head with the newest `steps`: each with its row, and each row with all that is folded into it. */
function stepsOf(c, steps) {
  const kept = new Set();
  const add = (e) => { for (const queue = [c.rowOf(e)]; queue.length;) { const x = queue.pop(); if (!kept.has(x)) { kept.add(x); queue.push(...(c.folds.under.get(x) || [])); } } };
  for (const e of c.timed) { if (kept.size >= steps) break; add(e); }
  for (const e of c.must) add(e);
  return kept;
}

function headWith(c, steps) {
  const { list, project, value, whole } = c;
  const kept = stepsOf(c, steps);
  const has = (e) => kept.has(e);
  const ids = new Set([...kept].map((e) => e.id));
  const facts = { phase: whole.phase ? whole.phase.number : null, counts: {}, gaps: {}, seats: {}, unlisted: [], here: [], height: null, lanes: {}, breaks: {}, on: {}, names: {} };
  const levels = [...value.levels];
  const named = new Set(levels.map((l) => l.number));
  const walk = (rows, num) => {
    const gaps = gapsOf(rows, (r) => Boolean(r.children) || has(r.event));
    if (gaps.length) facts.gaps[num] = gaps;
    let k = 0;
    for (const r of rows) {
      if (r.children) {
        const n = countOf(r);
        if (n) facts.counts[r.number] = n;
        // a level its steps alone make stands without them too
        if (!r.planned && !named.has(r.number)) levels.push({ project, item: r.item, number: r.number, phase: r.item === 'phase' ? r.title : null, code: null });
        walk(r.children, r.number);
      } else if (!has(r.event)) continue;
      else if (SESSION_ITEMS.has(r.item) && !isNumber(r.number)) facts.seats[r.event.id] = [num, k];
      k += 1;
    }
  };
  walk(whole.lp.tree, '');
  const rows = new Set(whole.lp.stations.map((x) => x.row.event));
  facts.unlisted = [...kept].filter((e) => !rows.has(e)).map((e) => e.id);
  if (whole.plan) facts.height = { main: whole.maps[0].ym, map: whole.maps[0].h };
  whole.maps.forEach((b, i) => {
    const gaps = gapsOf(c.marks[i] || [], has);
    if (gaps.length) facts.breaks[whole.plan ? b.phaseNumber : ''] = gaps;
    if (!whole.plan) return;
    const on = b.stations.filter((s) => has(s.e) && s.lane);
    const rowOfLane = new Map(b.lanes.map((l) => [l.key, l.row]));
    facts.lanes[b.phaseNumber] = { rows: b.rows, of: Object.fromEntries(on.map((s) => [s.lane, rowOfLane.get(s.lane)])) };
  });
  const usedBy = new Set([...kept].map(sessionIdOf).filter(Boolean));
  const last = (value.sessions || []).reduce((a, s) => (typeof s.ended_at === 'string' && (!a || s.ended_at > a.ended_at) ? s : a), null);
  const lastHere = whole.lp.mine.filter((s) => typeof s.ended_at === 'string').reduce((a, s) => (!a || s.ended_at > a.ended_at ? s : a), null);
  const sessions = value.sessions && value.sessions.filter((s) => usedBy.has(s.session) || s.ended_at == null || s === last || s === lastHere);
  const mine = new Set(whole.lp.mine.map((s) => s.session));
  facts.here = (sessions || []).map((s) => s.session).filter((s) => mine.has(s));
  const built = { form: list.built.form, value: { events: value.events.filter(has), levels, offMain: value.offMain.filter((x) => ids.has(x)), plans: Object.fromEntries(Object.entries(value.plans).map(([p, t]) => [p, planCut(String(t))])), sessions } };
  // what the steps here alone would draw otherwise on the maps: a mark's lane, a lane's name
  if (whole.plan) {
    const alone = asDrawn(project, built.value, list.later, facts);
    const at = new Map(alone.maps.flatMap((b) => b.stations.map((s) => [s.e.id, s.lane])));
    for (const b of whole.maps) for (const s of b.stations) if (has(s.e) && at.get(s.e.id) !== s.lane) facts.on[s.e.id] = s.lane;
    const said = new Map(asDrawn(project, { ...built.value, events: [...built.value.events] }, list.later, facts).maps.flatMap((b) => b.lanes.map((l) => [`${b.phaseNumber} ${l.key}`, l])));
    for (const b of whole.maps) for (const l of b.lanes) {
      const x = said.get(`${b.phaseNumber} ${l.key}`);
      if (x && (x.title !== l.title || x.code !== l.code || x.word !== l.word)) facts.names[l.key] = [l.title, l.code ?? null, l.word ?? null];
    }
  }
  return { built, turns: (list.turns || []).filter((t) => ids.has(t.id)), later: list.later ?? null, facts };
}
const countOf = (r) => r.children.reduce((a, x) => a + (x.children ? countOf(x) : 1 + x.rolled.length), 0);

/**
 * The head of a list (the first part's object, ready.js): its newest 300 steps, fewer where they would pass 200 KB as sent,
 * never fewer than the opening's; null where even those pass it. `sizeOf(text)` gives a text's bytes as sent (the maker's
 * gzip; this file has none of its own): without it no limit is kept.
 */
export function headOf(list, sizeOf = null) {
  const c = chosen(list);
  const full = headWith(c, HEAD_STEPS);
  const fits = (h) => !sizeOf || sizeOf(JSON.stringify({ ...names(list), head: h })) <= HEAD_MOST;
  if (fits(full)) return full;
  let best = headWith(c, 0);
  if (!fits(best)) return null;
  // between none beyond what it must hold and 300, the most that fit
  for (let lo = 0, hi = HEAD_STEPS; hi - lo > 1;) {
    const mid = (lo + hi) >> 1;
    const h = headWith(c, mid);
    if (fits(h)) { best = h; lo = mid; } else hi = mid;
  }
  return best;
}
