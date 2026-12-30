// S-038's page without a browser: the desk's own page on S-036's stand-in for one, with a set on the release whose old
// records are held back, so that a check can read which steps have lost their grey early and set them beside what the full
// reading then gives. Check author, from specs/S-038.md (frozen 2026-12-27), before any work exists. Not a test file.
import { openDesk, close, words, findAll, storage, database, PROJECT, SD, OWNER, NOW } from '../S-036/s036-desk.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { put as putPulls, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { head } from '../S-027/s027-projects.mjs';
import { cutSet, putCut, make } from './s038-set.mjs';
import { standin } from './s038-standin.mjs';

export { close, words, findAll, storage, database, PROJECT, SD, OWNER, NOW };
export const pullsOf = (s, commit = head(s.r)) => { const gh = makeGitHub({ [SD]: s.r }, { now: () => NOW }); putPulls(gh, SD, s.plain); return forMaker(gh, SD, s.r.dir, commit); };
// The set of a story as it stands: cut, or the check says that nothing was.
export async function setOf(s, o = {}) { const x = { pulls: pullsOf(s), ...o }; const set = standin ? await make(s.r, x) : await cutSet(s.r, x); if (set.code !== 0) throw new Error(`the setting: the maker made no set: ${set.said.slice(-600)}`); return set; }
export const isCut = (set) => { if (!set.cut && !standin) throw new Error(`the maker cut nothing, so no step can lose its grey early: it made ${set.names.map((n) => n.slice(43)).join(', ')}, of version ${set.version}`); return set; };

export const FIRST = /Newest steps checked, back to (\d{1,2} [A-Z][a-z]+)\. Those with a dashed circle are still being checked\./; export const OLDER = 'Older steps are still being checked';
export const grey = (d) => d.all((e) => /\breading\b/.test(e.className || '')).length > 0;
// open(s, set): a phone with nothing kept opens the project. `hold`: the parts held back until `go(part)`; `leave`, `change`
// and the rest are putCut's; `before(gh)`: more of GitHub's; `at`: the moment.
export async function open(s, set, { hold = [], at = NOW, before = null, own = {}, put = {}, onCall = null } = {}) {
  const gates = new Map(hold.map((p) => { let free; const until = new Promise((k) => { free = k; }); return [p, { until, free }]; })); let gh = null;
  const d = await openDesk({ samples: { [SD]: s.r }, hash: PROJECT(SD), at, ...own, before: async (g) => { gh = g; paged(g); putPulls(g, SD, s.plain); if (set) putCut(g, SD, set, put); if (before) await before(g); },
    onCall: async (c, p) => { const g = c.path === '/api/ready' ? gates.get(c.query.part) : null; if (g) await p.hold(g.until); return onCall ? onCall(c, p) : null; } });
  return Object.assign(d, { hub: gh, go: (p) => { for (const [k, g] of gates) if (!p || p === k) g.free(); }, asked: (part) => d.ready(part) });
}
// What a row shows, by its step's address: its words, but for its number, the line of what is folded in it, and what
// waits on the owner; and the place it stands in, by the names over it. `checked`: it has lost its grey while the rest is
// still being checked (README.md, "What the Builder provides").
const within = (e, f, out = []) => { for (const c of e.children || []) { if (f(c)) continue; if (c.text != null) out.push(c.text); else within(c, f, out); } return out; };
const has = (e, k) => !!e.attrs && k in e.attrs; const cls = (e) => ` ${e.className || ''} `;
const tidy = (l) => l.join(' ').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
export function rowsOf(d) {
  const up = new Map(); const walk = (e) => { for (const c of e.children || []) { up.set(c, e); walk(c); } }; walk(d.app.view); const out = new Map();
  for (const r of d.rows()) {
    const says = tidy(within(r, (e) => has(e, 'data-roll') || / (code|tl-dot|dot) /.test(cls(e)))).replace(/Waiting for your decision( #\d+)?/, 'waits').replace(/\b(written|recorded) (by|at)\b/g, ''); const place = [];
    for (let x = up.get(r); x; x = up.get(x)) if (has(x, 'data-fold') && x.tag === 'details') place.push(tidy(within((x.children || [])[0] || {}, () => false)).replace(/^(Milestone|Sprint|Phase|Iteration) [\d.]+ /, '').replace(/ \d+ (events?|steps?)\b.*$/, ''));
    const id = r.attrs['data-event']; out.set(id, { id, says, place: place.reverse().join(' > '), checked: has(r, 'data-checked') });
  }
  return out;
}
export const recorded = (row) => row.says; // for messages
// The page once the newest steps are checked and the old records aren't in, or, with `sure: false`, once it has had the time for it.
export async function newest(d, { sure = true, most = 60000 } = {}) { for (let i = 0; i * 5000 < most; i += 1) { await d.pass(5000); if (standin || FIRST.test(d.text())) break; } if (sure && !standin && !FIRST.test(d.text())) throw new Error(`nothing says the newest steps are checked: ${d.text().slice(0, 0) || 'the line "Newest steps checked, back to …" never came'}`); await d.unfold(); return d; }
export async function whole(d, most = 240000) { for (let i = 0; i * 5000 < most && grey(d); i += 1) await d.pass(5000); if (grey(d)) throw new Error('the grey never went, though every file is in'); await d.unfold(); return rowsOf(d); }
// The full reading: the page with a list made of all the records as they now stand, nothing of it cut and nothing newer than it.
// On the desk before this work an opening with the older list ends just so, in every case but one (`strays`); with no list at all
// some rows come out poorer (README.md, "Four more settings").
export async function truth(s, set, { at = NOW } = {}) { const all = await make(s.r, { pulls: pullsOf(s), at: new Date(at - 30000).toISOString() }); if (all.code !== 0) throw new Error(`the setting: the maker made no set: ${all.said.slice(-600)}`); const d = await open(s, all, { at }); try { return Object.assign(await whole(d), { full: all.open('list').built.value.events }); } finally { close(); } } // `full`: the steps of a list made of all the records
// How a finished page differs from the full reading. `frozen` names a spec's frozen step, for the one case where today's desk
// differs too (README.md, "Owed"): the commit that froze it has left main's own line. Then three things may differ and no
// other: its old frozen step lingers, its new one is missing, and so is that commit.
export function strays(last, end, frozen = null) {
  const late = frozen ? [...last.keys()].find((id) => frozen(id) && !end.has(id)) : null; const next = late && [...end.keys()].find((id) => frozen(id) && !last.has(id)); const over = new Set(late ? [late] : []); const lost = new Set(late ? [next, late.replace(/\/other\/.*@([0-9a-f]{40}).*$/, '/commit/$1')] : []);
  const out = []; for (const id of new Set([...last.keys(), ...end.keys()])) { const a = last.get(id); const z = end.get(id); if (a && z ? a.says === z.says : a ? over.has(id) : lost.has(id)) continue; out.push(!z ? `not in the full reading: ${id}` : !a ? `missing: ${id}` : `${id}: "${a.says.slice(0, 200)}", and in full "${z.says.slice(0, 200)}"`); } return out;
}
// What the page has asked GitHub for, by kind of address: { <address, its commits' and files' names taken out>: how many }.
export const kindsAsked = (d) => d.hub.log.reduce((o, e) => { const k = `${e.method} ${e.url} ${e.body || ''}`.replace(/[0-9a-f]{40}/g, '#').replace(/(\/assets\/|\/s027\/)\d+/g, '$1#'); o[k] = (o[k] || 0) + 1; return o; }, {});
export const moreAsked = (d, was) => Object.entries(d).filter(([k, n]) => n > (was[k] || 0)).map(([k, n]) => `${n}, not ${was[k] || 0}: ${k.slice(0, 200)}`);
// judge(mid, end): the confirmed rows that the full reading lacks or has otherwise.
export function judge(mid, end) { const wrong = []; for (const r of mid.values()) { if (!r.checked) continue; const t = end.get(r.id); if (!t) wrong.push(`${r.id.split('/').slice(2).join('/').slice(-60)}: not in the full reading`); else if (t.says !== r.says) wrong.push(`${r.id.split('/').slice(2).join('/').slice(-60)}: "${r.says.slice(0, 150)}", and in full "${t.says.slice(0, 150)}"`); else if (t.place !== r.place) wrong.push(`${r.id.split('/').slice(2).join('/').slice(-60)}: under "${r.place}", and in full under "${t.place}"`); } return wrong; }
export const checkedOf = (rows) => [...rows.values()].filter((r) => r.checked);
